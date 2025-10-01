import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/auth';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, RefreshCw, Users, UserPlus } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface Message {
  id: string;
  content: string;
  sender_id: string;
  sender_name: string;
  created_at: string;
}

interface ForumTopic {
  id: string;
  title: string;
  description: string;
  created_by: string;
  created_at: string;
  message_count: number;
}

interface UserProfile {
  first_name: string;
  last_name: string;
}

const DoctorCommunity: React.FC = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [topics, setTopics] = useState<ForumTopic[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [newTopic, setNewTopic] = useState('');
  const [newTopicDescription, setNewTopicDescription] = useState('');
  const [showNewTopicForm, setShowNewTopicForm] = useState(false);

  useEffect(() => {
    fetchTopics();
  }, []);

  useEffect(() => {
    if (activeTopic) {
      fetchMessages(activeTopic);
    }
  }, [activeTopic]);

  const fetchTopics = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('forum_topics')
        .select('id, title, description, created_by, created_at, message_count')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTopics(data || []);
    } catch (error) {
      console.error('Error fetching topics:', error);
      toast({
        title: 'Failed to load topics',
        description: 'Please try again later',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (topicId: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('forum_messages')
        .select('id, content, sender_id, profiles(first_name, last_name), created_at')
        .eq('topic_id', topicId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const formattedMessages = data?.map((message) => {
        // Safely extract the profile data as an object, not an array
        const profile = message.profiles as unknown as UserProfile;
        return {
          id: message.id,
          content: message.content,
          sender_id: message.sender_id,
          sender_name: profile ? 
            `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'Unknown User' : 
            'Unknown User',
          created_at: message.created_at,
        };
      }) || [];

      setMessages(formattedMessages);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast({
        title: 'Failed to load messages',
        description: 'Please try again later',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !activeTopic || !user) return;

    try {
      // Insert the message
      const { data, error } = await supabase
        .from('forum_messages')
        .insert({
          content: newMessage,
          sender_id: user.id,
          topic_id: activeTopic,
        })
        .select('id, content, sender_id, created_at');

      if (error) throw error;

      if (data && data[0]) {
        // Add the new message to the list
        // Extract first and last name from user.name
        const nameParts = user.name ? user.name.split(' ') : ['Unknown'];
        const firstName = nameParts[0];
        const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';
        
        const newMessageObj: Message = {
          id: data[0].id,
          content: data[0].content,
          sender_id: data[0].sender_id,
          sender_name: user.name || 'Unknown User',
          created_at: data[0].created_at,
        };

        setMessages((prevMessages) => [...prevMessages, newMessageObj]);
        
        // Update message count for the topic
        await supabase
          .rpc('increment_topic_message_count', { topic_id: activeTopic });
          
        // Refresh the topics list to update message counts
        fetchTopics();
      }

      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: 'Failed to send message',
        description: 'Please try again later',
        variant: 'destructive',
      });
    }
  };

  const createTopic = async () => {
    if (!newTopic.trim() || !user) return;

    try {
      const { data, error } = await supabase
        .from('forum_topics')
        .insert({
          title: newTopic,
          description: newTopicDescription,
          created_by: user.id,
          message_count: 0
        })
        .select();

      if (error) {
        console.error('Error creating topic:', error);
        throw error;
      }

      if (data) {
        toast({
          title: 'Topic created',
          description: 'Your new topic has been created successfully',
        });
        
        setNewTopic('');
        setNewTopicDescription('');
        setShowNewTopicForm(false);
        fetchTopics();
      }
    } catch (error) {
      console.error('Error creating topic:', error);
      toast({
        title: 'Failed to create topic',
        description: 'Please try again later',
        variant: 'destructive',
      });
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', { 
      dateStyle: 'medium', 
      timeStyle: 'short' 
    }).format(date);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Doctor Community</h1>
          <p className="text-muted-foreground">
            Connect with other healthcare professionals
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={fetchTopics}
            className="flex items-center gap-1"
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </Button>
          <Button 
            onClick={() => setShowNewTopicForm(!showNewTopicForm)}
            className="flex items-center gap-1"
          >
            {showNewTopicForm ? 'Cancel' : <><UserPlus className="h-4 w-4" /> New Topic</>}
          </Button>
        </div>
      </div>

      {showNewTopicForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Topic</CardTitle>
            <CardDescription>
              Start a new discussion with your colleagues
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Topic Title</label>
              <Input
                placeholder="Enter topic title"
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <Input
                placeholder="Enter topic description"
                value={newTopicDescription}
                onChange={(e) => setNewTopicDescription(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button onClick={createTopic}>Create Topic</Button>
          </CardFooter>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="mr-2 h-5 w-5" /> Topics
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading && !topics.length ? (
              <div className="py-8 text-center">
                <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                <p className="mt-2 text-sm text-muted-foreground">Loading topics...</p>
              </div>
            ) : topics.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-muted-foreground">No topics available</p>
                <Button 
                  variant="outline" 
                  className="mt-2"
                  onClick={() => setShowNewTopicForm(true)}
                >
                  Create the first topic
                </Button>
              </div>
            ) : (
              <ScrollArea className="h-[500px]">
                <div className="space-y-2">
                  {topics.map((topic) => (
                    <div
                      key={topic.id}
                      className={`p-3 rounded-md cursor-pointer hover:bg-muted transition-colors ${
                        activeTopic === topic.id ? 'bg-muted' : ''
                      }`}
                      onClick={() => setActiveTopic(topic.id)}
                    >
                      <h3 className="font-medium">{topic.title}</h3>
                      <p className="text-sm text-muted-foreground truncate">
                        {topic.description}
                      </p>
                      <div className="flex justify-between items-center mt-2 text-xs text-muted-foreground">
                        <span>{formatDate(topic.created_at)}</span>
                        <span>{topic.message_count} message{topic.message_count !== 1 ? 's' : ''}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>
              {activeTopic 
                ? topics.find(t => t.id === activeTopic)?.title || 'Discussion'
                : 'Select a topic to start chatting'}
            </CardTitle>
            {activeTopic && (
              <CardDescription>
                {topics.find(t => t.id === activeTopic)?.description}
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            {!activeTopic ? (
              <div className="py-12 text-center">
                <p className="text-muted-foreground">Select a topic from the list to view messages</p>
              </div>
            ) : loading && !messages.length ? (
              <div className="py-12 text-center">
                <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                <p className="mt-2 text-sm text-muted-foreground">Loading messages...</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-muted-foreground">No messages yet. Be the first to post!</p>
              </div>
            ) : (
              <ScrollArea className="h-[400px]">
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${
                        message.sender_id === user?.id ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <div
                        className={`max-w-[80%] rounded-lg p-3 ${
                          message.sender_id === user?.id
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback className="text-xs">
                              {message.sender_name
                                .split(' ')
                                .map((n) => n[0])
                                .join('')}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs font-medium">{message.sender_name}</span>
                        </div>
                        <p className="break-words whitespace-pre-wrap">{message.content}</p>
                        <div className="mt-1 text-right">
                          <span className="text-xs opacity-70">
                            {formatDate(message.created_at)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
          {activeTopic && (
            <CardFooter>
              <div className="flex w-full items-center space-x-2">
                <Input
                  placeholder="Type your message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  disabled={!activeTopic}
                />
                <Button 
                  size="icon" 
                  onClick={sendMessage} 
                  disabled={!newMessage.trim() || !activeTopic}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </CardFooter>
          )}
        </Card>
      </div>
    </div>
  );
};

export default DoctorCommunity;
